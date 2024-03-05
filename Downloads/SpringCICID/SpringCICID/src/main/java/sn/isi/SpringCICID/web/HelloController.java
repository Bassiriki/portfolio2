package sn.isi.SpringCICID.web;


import org.springframework.http.HttpStatus;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/hello")
public class HelloController {
    @GetMapping ResponseEntity<String> message (){

        return new ResponseEntity<>("salam ",HttpStatus.OK);
    }
}
